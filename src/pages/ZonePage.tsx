import { wilayaName } from "../lib/wilayaName";
import { Mail, Phone } from "lucide-react";
import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS, zonePath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, serviceListNode } from "../router/jsonld";
import { company } from "../data/company";
import { coverageBySlug, COVERAGE } from "../data/coverage";
import { publishedServices } from "../data/sections";
import { openWizard } from "../utils/wizard";

/**
 * `/zones/[wilaya]` — one covered wilaya (phase 4).
 *
 * The rule for these pages is strict: **no local reference and no local text is
 * invented**. So the page carries the wilaya's name (from section 0), the same
 * published catalogue every other route shows, and the real contact channels —
 * nothing about the region, its sites, its crops or its projects, because no such
 * fact was supplied. The request itself asks for the place and the timing
 * (wizard steps 2 and 3), which is where a location belongs.
 */
export default function ZonePage({ slug }: { slug: string }) {
  const dict = useDict();
  const t = dict.routes.zone;
  const c = dict.routes.common;
  const zone = coverageBySlug(slug);

  /* matchRoute only resolves a slug present in `COVERAGE`; this is the safety
     net for a direct mount. */
  if (!zone) return null;
  const name = wilayaName(zone.name, dict.place.city);

  const path = zonePath(zone.slug);
  const services = publishedServices(dict);

  usePageMeta({
    title: `${t.titleFor(name)} — ${company.shortName}`,
    description: t.metaDescription(name),
    path,
    jsonLd: [
      serviceListNode(
        services.map((service) => ({
          name: service.title,
          description: service.intro,
          path,
        })),
      ),
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: dict.routes.prestations.coverageTitle, path: PATHS.prestations },
        { name: name },
      ]),
    ],
  });

  return (
    <>
      <PageHeader
        eyebrow={dict.routes.prestations.coverageTitle}
        title={t.titleFor(name)}
        lede={t.ledeFor(name)}
        crumbs={[{ label: dict.routes.prestations.coverageTitle, to: PATHS.prestations }, { label: name }]}
      >
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="zone-services-heading" className="bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="zone-services-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
            {t.servicesTitle}
          </h2>
          <Reveal>
            <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3" role="list">
              {services.map((service) => (
                <li key={service.slug} className="bg-white">
                  <article className="flex h-full flex-col p-7 lg:p-8">
                    <h3 className="font-display text-[1.08rem] leading-snug font-medium tracking-tight text-navy-900">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{service.intro}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
                      <Link
                        to={`/services/${service.slug}`}
                        className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[12.5px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                      >
                        {c.detailCta}
                      </Link>
                      <button
                        type="button"
                        onClick={() => openWizard(service.apiValue)}
                        className="inline-flex min-h-11 items-center border border-line-strong px-4 py-2 text-[12.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                      >
                        {c.quoteCta}
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* "Une question ?" — the real channels, and the other wilayas when the
          owner answers more than one. */}
      <section aria-labelledby="zone-question-heading" className="border-t border-line bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="zone-question-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
            {t.questionTitle}
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a
              href={`tel:${company.phoneHref}`}
              className="inline-flex min-h-11 items-center gap-2 text-[13.5px] font-medium text-navy-900 transition-colors hover:text-navy-700"
            >
              <Phone size={15} className="text-signal-600" aria-hidden="true" />
              <span dir="ltr" className="inline-block">
                {company.phone}
              </span>
            </a>
            <a
              href={`mailto:${company.email}`}
              className="inline-flex min-h-11 items-center gap-2 text-[13.5px] font-medium text-navy-900 transition-colors hover:text-navy-700"
            >
              <Mail size={15} className="text-signal-600" aria-hidden="true" />
              {t.questionCta}
            </a>
            <Link
              to={PATHS.contact}
              className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {c.contactCta}
            </Link>
          </div>

          {COVERAGE.length > 1 ? (
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-[12px] font-semibold text-mute">{t.backToCoverage}</p>
              <ul className="mt-3 flex flex-wrap gap-2.5" role="list">
                {COVERAGE.map((other) => (
                  <li key={other.slug}>
                    <Link
                      to={zonePath(other.slug)}
                      aria-current={other.slug === zone.slug ? "page" : undefined}
                      className="inline-flex min-h-11 items-center border border-line-strong px-4 py-2 text-[13px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                    >
                      {other.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
