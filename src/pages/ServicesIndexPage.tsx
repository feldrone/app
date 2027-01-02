import PageHeader from "../components/PageHeader";
import ServiceFinder from "../components/ServiceFinder";
import IndustryCatalogue from "../components/IndustryCatalogue";
import IntentTiles from "../components/IntentTiles";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { publishedServicePages, PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, serviceListNode } from "../router/jsonld";
import { openWizard } from "../utils/wizard";
import { cn } from "../utils/cn";
import { IllustrationTag } from "../components/IllustrationTag";

/**
 * `/services` — the service overview.
 *
 * Six detail pages, three of them priority. Each card routes to its own page;
 * the priority ones are marked and given the first row, so the commercial
 * poles (sales & rental) never visually dominate the professional services.
 */
export default function ServicesIndexPage() {
  const dict = useDict();
  const t = dict.routes.services;
  const c = dict.routes.common;
  /* C6 — only the services the company can actually perform are catalogued;
     the numbering follows the published position, as it already did. */
  const entries = publishedServicePages().map((page, index) => {
    const copy = dict.routes.service[page.slug];
    const sources = page.sources
      .map((slug) => dict.services.list.find((s) => s.slug === slug))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    return {
      slug: page.slug,
      label: copy.label,
      summary: sources[0]?.intro ?? "",
      points: sources.flatMap((s) => s.points).slice(0, 3),
      primary: sources.some((s) => s.priority === "primary"),
      apiValue: sources[0]?.apiValue ?? "",
      index: String(index + 1).padStart(2, "0"),
      // V14 — the catalogue was the only content page with no imagery at all.
      // The photographs already exist (the same validated entries the landing
      // index and the detail pages read), so no new asset and no new claim:
      // the first source of each page supplies image and alternative text, and
      // `dict.media` keeps that text in the visitor's language.
      image: sources[0]?.image ?? null,
      alt: sources[0] ? (dict.media.services[sources[0].slug] ?? sources[0].image.alt) : "",
    };
  });

  // V13 — this route describes its own catalogue: an ItemList of the six real
  // detail pages (no offer, no price, no rating) plus the breadcrumb trail that
  // mirrors the visible one below.
  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.services,
    jsonLd: [
      serviceListNode(
        entries.map((entry) => ({
          name: entry.label,
          description: entry.summary,
          path: `/services/${entry.slug}`,
        })),
      ),
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: t.title },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} crumbs={[{ label: t.title }]}>
        <p className="mt-7 border-s-2 border-signal-600 ps-4 text-[13.5px] leading-relaxed text-mute">{t.note}</p>
        {/* Phase 3 — the compact tiles at the head of the catalogue, so the
            other intents (renting, buying, maintenance, training) stay one tap
            away from here too. */}
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="services-index-heading" className="bg-paper py-20 lg:py-28">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="services-index-heading" className="sr-only">
            {t.title}
          </h2>
          <Reveal>
          <ul className="grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
            {entries.map((entry) => (
              <li key={entry.slug} className="bg-white">
                <article className="flex h-full flex-col transition-colors duration-300 hover:bg-paper">
                  {entry.image && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-900">
                      <img
                        src={entry.image.src}
                        srcSet={entry.image.srcSet}
                        sizes="(max-width: 767px) 92vw, (max-width: 1279px) 46vw, 29vw"
                        width={entry.image.width}
                        height={entry.image.height}
                        alt={entry.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <IllustrationTag label={dict.media.caption} />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-8 lg:p-10">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="index-row__n font-display text-[13px] font-semibold">
                      {entry.index}
                    </span>
                    {entry.primary && (
                      <span className="border border-signal-600/40 px-2.5 py-1 text-[11.5px] font-semibold text-signal-700">
                        {dict.services.priorityBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-6 font-display text-[1.35rem] leading-snug font-medium tracking-tight text-navy-900">
                    <Link to={`/services/${entry.slug}`} className="transition-colors hover:text-navy-700">
                      {entry.label}
                    </Link>
                  </h3>
                  <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">{entry.summary}</p>

                  {entry.points.length > 0 && (
                    <ul aria-label={c.coverageTitle} className="mt-6 space-y-2">
                      {entry.points.map((point) => (
                        <li key={point} className="flex items-baseline gap-2.5 text-[12.5px] leading-snug text-ink">
                          <span className="datum mt-[7px]" aria-hidden="true" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
                    <Link
                      to={`/services/${entry.slug}`}
                      className="inline-flex items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                    >
                      {c.detailCta}
                    </Link>
                    <button
                      type="button"
                      onClick={() => openWizard(entry.apiValue)}
                      className={cn(
                        "inline-flex items-center gap-2 px-4 py-2 text-[12px] font-medium tracking-wide transition-colors",
                        entry.primary
                          ? "bg-navy-900 text-white hover:bg-navy-800"
                          : "border border-line-strong text-navy-900 hover:border-navy-900 hover:bg-paper",
                      )}
                    >
                      {c.quoteCta}
                    </button>
                  </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          </Reveal>

        </div>
      </section>

      {/* V13 — assisted selection, placed after the catalogue and before the
          closing action band: the visitor who scrolled through six poles
          without recognising their need gets an orientation, and its CTA hands
          the canonical service value to the existing quote route. */}
      <ServiceFinder />

      {/* Closing action band — one clear next step, in the site's own idiom. */}
      <section aria-labelledby="services-cta-heading" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="border border-line bg-paper px-8 py-12 lg:px-14 lg:py-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 id="services-cta-heading" className="font-display text-[1.7rem] leading-tight font-medium tracking-tight text-navy-900 sm:text-[2rem]">
                  {c.ctaTitle}
                </h2>
                <p className="mt-5 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{c.ctaBody}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end">
                <button
                  type="button"
                  onClick={() => openWizard()}
                  className="inline-flex items-center gap-2 bg-navy-900 px-6 py-3.5 text-[13px] font-medium tracking-wide text-white transition-[background-color,transform] duration-200 hover:bg-navy-800 active:translate-y-px"
                >
                  {c.quoteCta}
                </button>
                <Link
                  to={PATHS.contact}
                  className="inline-flex items-center gap-2 border border-line-strong px-6 py-3.5 text-[13px] font-medium tracking-wide text-navy-900 transition-colors hover:border-navy-900 hover:bg-white"
                >
                  {c.contactCta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Phase 4 — the industry catalogue fed by the same data file. Empty
          today (capability I is off), so it renders nothing at all. */}
      <IndustryCatalogue />
    </>
  );
}
