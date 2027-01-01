import { wilayaName } from "../lib/wilayaName";
import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS, prestationPath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, serviceListNode } from "../router/jsonld";
import { publishedPrices } from "../data/prices";
import { COVERAGE } from "../data/coverage";
import { visibleSectors } from "../data/prestations";
import { openWizard } from "../utils/wizard";

/**
 * `/prestations` — the catalogue of sectors (phase 4).
 *
 * Four bands, each one derived from a data file:
 *  · the compact intent tiles at the top, so a visitor who landed here by a
 *    search can still start a request in one click (phase 3 requirement);
 *  · the visible sectors — a sector with fewer than three published prestations
 *    is not listed, and its address answers with `/services`;
 *  · the price lines — empty today (`src/data/prices.ts` carries ten entries and
 *    no amount), so the band is not rendered: no "from X DA" without a number,
 *    no "prices coming soon";
 *  · the coverage band — the wilayas of section 0, each linking to its page.
 *
 * The home page's own `sectors` band is untouched: this route reads
 * `src/data/prestations.ts`, not `dict.services.list`.
 */
export default function PrestationsPage() {
  const dict = useDict();
  const t = dict.routes.prestations;
  const c = dict.routes.common;
  const sectors = visibleSectors();
  const prices = publishedPrices();
  const locale = dict.locale.tag;

  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.prestations,
    jsonLd: [
      serviceListNode(
        sectors.map((sector) => ({
          name: dict.prestations.sectors[sector.slug].name,
          description: dict.prestations.sectors[sector.slug].lede,
          path: prestationPath(sector.slug),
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
        <div className="mt-8">
          <IntentTiles variant="compact" />
        </div>
      </PageHeader>

      <section aria-labelledby="sectors-heading" className="bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="sectors-heading" className="font-display text-[1.35rem] font-medium tracking-tight text-navy-900">
            {t.sectorsTitle}
          </h2>
          <Reveal>
            <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3" role="list">
              {sectors.map((sector, index) => {
                const copy = dict.prestations.sectors[sector.slug];
                const total = sector.categories.flatMap((category) => category.items).length;
                return (
                  <li key={sector.slug} className="bg-white">
                    <article className="flex h-full flex-col p-7 transition-colors duration-300 hover:bg-paper lg:p-8">
                      <span className="index-row__n font-display text-[13px] font-semibold">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-5 font-display text-[1.2rem] leading-snug font-medium tracking-tight text-navy-900">
                        <Link to={prestationPath(sector.slug)} className="transition-colors hover:text-navy-700">
                          {copy.name}
                        </Link>
                      </h3>
                      <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{copy.lede}</p>
                      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
                        <Link
                          to={prestationPath(sector.slug)}
                          className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                        >
                          {c.detailCta}
                        </Link>
                        <span className="text-[12px] text-mute tabular-nums">{total}</span>
                      </div>
                    </article>
                  </li>
                );
              })}
              {/* "Autre" is not a sector: it opens the project wizard, where
                  step 1 lists the services that can be performed. */}
              <li className="bg-white">
                <article className="flex h-full flex-col p-7 transition-colors duration-300 hover:bg-paper lg:p-8">
                  <span className="index-row__n font-display text-[13px] font-semibold">
                    {String(sectors.length + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 font-display text-[1.2rem] leading-snug font-medium tracking-tight text-navy-900">
                    {t.other}
                  </h3>
                  <div className="mt-auto pt-7">
                    <button
                      type="button"
                      onClick={() => openWizard()}
                      className="inline-flex min-h-11 items-center bg-navy-900 px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                    >
                      {c.quoteCta}
                    </button>
                  </div>
                </article>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Price lines — rendered only when an entry carries an amount AND its
          capability is active. Today: ten planned entries, no amount, so no
          band at all. */}
      {prices.length > 0 ? (
        <section aria-labelledby="prices-heading" className="border-t border-line bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="prices-heading" className="font-display text-[1.35rem] font-medium tracking-tight text-navy-900">
              {t.pricesTitle}
            </h2>
            <dl className="mt-7 border-t border-line">
              {prices.map((entry) => (
                <div key={entry.id} className="border-b border-line py-4">
                  <dt className="text-[14px] font-medium text-ink">{dict.prestations.priceEntries[entry.id]}</dt>
                  {entry.rows.map((row, i) => (
                    <dd
                      key={`${entry.id}-${row.audience ?? "single"}-${i}`}
                      className="mt-1 flex flex-wrap items-baseline gap-x-3 text-[13px] text-ink-soft"
                    >
                      <span>{row.audience ? dict.prestations.priceAudiences[row.audience] : t.pricesFrom}</span>
                      <span dir="ltr" className="inline-block font-display font-semibold text-navy-900 tabular-nums">
                        {new Intl.NumberFormat(locale).format(row.value)}
                      </span>
                      <span className="text-mute">{t.currency}</span>
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {/* Coverage — the wilayas of section 0. One link per wilaya; no local
          reference, no invented project, nothing about the region beyond its
          name (the rule is stated again on each zone page). */}
      {COVERAGE.length > 0 ? (
        <section aria-labelledby="coverage-heading" className="border-t border-line bg-paper py-16 lg:py-24">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="coverage-heading" className="font-display text-[1.35rem] font-medium tracking-tight text-navy-900">
              {t.coverageTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-soft">{t.coverageLede}</p>
            <ul className="mt-7 flex flex-wrap gap-3" role="list">
              {COVERAGE.map((zone) => (
                <li key={zone.slug}>
                  <Link
                    to={`/zones/${zone.slug}`}
                    className="inline-flex min-h-11 items-center border border-line-strong bg-white px-5 py-2.5 text-[13.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                  >
                    {wilayaName(zone.name, dict.place.city)}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => openWizard()}
              className="mt-8 inline-flex min-h-11 items-center justify-center bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {c.quoteCta}
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
