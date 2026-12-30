import PageHeader from "../components/PageHeader";
import IntentTiles from "../components/IntentTiles";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { serviceOf, visibleGuideTypes } from "../data/prestations";
import { openWizard } from "../utils/wizard";

/**
 * `/guide` — how a mission runs (phase 4).
 *
 * Three steps, stated exactly as far as the published method goes: you book, the
 * mission is carried out, the images are handed over. No delay is promised, no
 * result is guaranteed, no price appears.
 *
 * The grid lists the mission types the catalogue can really serve today
 * (`visibleGuideTypes()`): each type carries the prestations it maps to, and a
 * type whose prestations all need an inactive capability is not listed at all —
 * which is why weddings, events, tourism, real estate, agriculture and the
 * institutional type stay out while photo/video, multispectral and industrial
 * inspection are switched off. "Commander maintenant" opens the project wizard
 * pre-filled with the type's first active prestation.
 */
export default function GuidePage() {
  const dict = useDict();
  const t = dict.routes.guide;
  const c = dict.routes.common;
  const types = visibleGuideTypes();

  usePageMeta({
    title: t.meta.title,
    description: t.meta.description,
    path: PATHS.guide,
    jsonLd: [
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

      <section aria-labelledby="steps-heading" className="bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <h2 id="steps-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
            {t.stepsTitle}
          </h2>
          <Reveal>
            <ol className="mt-7 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-3" role="list">
              {t.steps.map((step, index) => (
                <li key={step.title} className="bg-white p-7 lg:p-8">
                  <p className="index-row__n font-display text-[13px] font-semibold">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-5 font-display text-[1.12rem] leading-snug font-medium tracking-tight text-navy-900">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{step.body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Mission types — only the ones with an active prestation. When the
          catalogue has none (today: photo/video, multispectral and industrial
          inspection are all switched off, and the remaining types map to them),
          the band is not rendered rather than shown empty. */}
      {types.length > 0 ? (
        <section aria-labelledby="types-heading" className="border-t border-line bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
            <h2 id="types-heading" className="font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
              {t.gridTitle}
            </h2>
            <Reveal>
              <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3" role="list">
                {types.map((type) => (
                  <li key={type.id} className="bg-white">
                    <article className="flex h-full flex-col p-7 lg:p-8">
                      <h3 className="font-display text-[1.08rem] leading-snug font-medium tracking-tight text-navy-900">
                        {t.types[type.id]}
                      </h3>
                      <ul className="mt-4 space-y-1.5" role="list">
                        {type.visible.map((item) => (
                          <li key={item.id} className="flex items-baseline gap-2.5 text-[13px] leading-snug text-ink-soft">
                            <span className="datum mt-[7px]" aria-hidden="true" />
                            {dict.prestations.items[item.id]}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => openWizard(serviceOf(type.visible[0]))}
                        className="mt-auto inline-flex min-h-11 w-fit items-center justify-center bg-navy-900 px-5 py-2.5 pt-7 text-[12.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                      >
                        {t.order}
                      </button>
                    </article>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section aria-label={c.ctaTitle} className="border-t border-line bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="button"
              onClick={() => openWizard()}
              className="inline-flex min-h-11 items-center justify-center bg-navy-900 px-6 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
            >
              {t.order}
            </button>
            <Link
              to={PATHS.prestations}
              className="inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {dict.routes.prestations.title}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
