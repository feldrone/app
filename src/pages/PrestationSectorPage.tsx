import { Building2, Factory, Gem, Landmark, Mail, Sprout, Video, type LucideIcon } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { company } from "../data/company";
import IntentTiles from "../components/IntentTiles";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS, prestationPath } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode, serviceListNode } from "../router/jsonld";
import { serviceOf, visibleSector, visibleSectors } from "../data/prestations";
import { openWizard } from "../utils/wizard";
import { cn } from "../utils/cn";

/**
 * `/prestations/[secteur]` — one sector of the catalogue (phase 4).
 *
 * Title, « Commander maintenant », the icon row that switches sector, up to six
 * highlighted prestations, the complete list by category, and « Une question ? ».
 * Every prestation opens the project wizard pre-filled with the canonical French
 * `apiValue` of the service that carries it (`serviceOf`), so the intake API
 * receives the identifiers it has always received, in any language.
 *
 * Nothing is invented here: a prestation is printed when `src/data/prestations.ts`
 * declares it and its capability is active. A sector that falls below three
 * visible prestations never reaches this component — `matchRoute` answers with
 * `/services` instead.
 */

/* One icon per sector, chosen for what the sector does rather than as
   decoration. An unknown slug gets no icon, never a random one. */
const SECTOR_ICONS: Record<string, LucideIcon> = {
  "construction-btp": Building2,
  "mines-carrieres": Gem,
  immobilier: Landmark,
  "audiovisuel-medias": Video,
  "agriculture-viticulture": Sprout,
  "industrie-logistique": Factory,
};

export default function PrestationSectorPage({ slug }: { slug: string }) {
  const dict = useDict();
  const t = dict.routes.prestation;
  const c = dict.routes.common;
  const sector = visibleSector(slug);
  const sectors = visibleSectors();

  /* matchRoute already redirects a hidden sector to /services; this fallback is
     only a safety net for a direct component mount. */
  if (!sector) return null;

  const copy = dict.prestations.sectors[sector.slug];
  const allItems = sector.categories.flatMap((category) => category.items);
  const path = prestationPath(sector.slug);

  usePageMeta({
    title: `${copy.name} — ${company.shortName}`,
    description: t.metaDescription(copy.name),
    path,
    jsonLd: [
      serviceListNode(
        allItems.map((item) => ({
          name: dict.prestations.items[item.id],
          description: copy.lede,
          path,
        })),
      ),
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: dict.routes.prestations.title, path: PATHS.prestations },
        { name: copy.name },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={dict.routes.prestations.eyebrow} title={copy.name} lede={copy.lede}
        crumbs={[{ label: dict.routes.prestations.title, to: PATHS.prestations }, { label: copy.name }]}>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={() => openWizard(allItems[0] ? serviceOf(allItems[0]) : undefined)}
            className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
          >
            {t.order}
          </button>
          <a
            href={`mailto:${company.email}`}
            className="inline-flex min-h-11 items-center gap-2 border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
          >
            <Mail size={15} className="text-signal-600" aria-hidden="true" />
            {t.questionTitle} — {t.questionCta}
          </a>
        </div>
      </PageHeader>

      {/* Icon row — switch sector. Each entry is a live sector; the current one
          is marked with `aria-current="page"`. */}
      <nav aria-label={t.sectorsAria} className="border-b border-line bg-white">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <ul className="flex flex-wrap gap-x-2 gap-y-2 py-5" role="list">
            {sectors.map((entry) => {
              const Icon = SECTOR_ICONS[entry.slug];
              const current = entry.slug === sector.slug;
              const label = dict.prestations.sectors[entry.slug].name;
              const className = cn(
                "inline-flex min-h-11 items-center gap-2 border px-4 py-2.5 text-[12.5px] font-medium transition-colors",
                current
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-line-strong text-navy-900 hover:border-navy-900 hover:bg-paper",
              );
              return (
                <li key={entry.slug}>
                  {current ? (
                    <span className={className} aria-current="page">
                      {Icon ? <Icon size={15} aria-hidden="true" /> : null}
                      {label}
                    </span>
                  ) : (
                    <Link to={prestationPath(entry.slug)} className={className}>
                      {Icon ? <Icon size={15} aria-hidden="true" /> : null}
                      {label}
                    </Link>
                  )}
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => openWizard()}
                className="inline-flex min-h-11 items-center gap-2 border border-line-strong px-4 py-2.5 text-[12.5px] font-medium text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
              >
                {dict.routes.prestations.other}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {sector.featured.length > 0 ? (
        <section aria-labelledby="featured-heading" className="bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="featured-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.featuredTitle}
            </h2>
            <Reveal>
              <ul className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3" role="list">
                {sector.featured.map((item) => (
                  <li key={item.id} className="bg-white">
                    <button
                      type="button"
                      onClick={() => openWizard(serviceOf(item))}
                      className="flex h-full w-full flex-col items-start p-6 text-start transition-colors duration-300 hover:bg-paper"
                    >
                      <span className="font-display text-[1.08rem] leading-snug font-medium tracking-tight text-navy-900">
                        {dict.prestations.items[item.id]}
                      </span>
                      <span className="mt-4 inline-flex min-h-9 items-center border-b border-line-strong pb-0.5 text-[12.5px] font-semibold text-navy-900">
                        {t.order}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="all-heading" className="border-t border-line bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="all-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
            {t.allTitle}
          </h2>
          {sector.categories.map((category) => (
            <div key={category.id ?? "sans-categorie"} className="mt-8 border-t border-line pt-6 first:mt-6">
              {category.id ? (
                <h3 className="text-[12px] font-semibold text-mute">{dict.prestations.categories[category.id]}</h3>
              ) : null}
              <ul className={cn("grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-3", category.id && "mt-4")} role="list">
                {category.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openWizard(serviceOf(item))}
                      className="group flex w-full min-h-11 items-center gap-3 border-b border-line py-2.5 text-start transition-colors hover:border-navy-900"
                    >
                      <span className="datum mt-0 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink transition-colors group-hover:text-navy-900">
                        {dict.prestations.items[item.id]}
                      </span>
                      <span className="shrink-0 text-[11.5px] text-mute opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        {t.order}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-8">
            <button
              type="button"
              onClick={() => openWizard(allItems[0] ? serviceOf(allItems[0]) : undefined)}
              className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {t.order}
            </button>
            <Link
              to={PATHS.prestations}
              className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {t.backToAll}
            </Link>
          </div>
        </div>
      </section>

      {/* Phase 3 — the compact tiles, so the four other intents stay reachable
          from a sector page without going back to the landing page. */}
      <section aria-label={dict.intent.aria} className="border-t border-line bg-paper py-10 lg:py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <IntentTiles variant="compact" />
        </div>
      </section>
    </>
  );
}
