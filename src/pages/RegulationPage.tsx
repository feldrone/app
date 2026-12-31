import { ExternalLink, Scale } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { Link } from "../router";
import { PATHS } from "../router/routes";
import { useDict } from "../i18n";
import { usePageMeta } from "../router/seo";
import { breadcrumbNode } from "../router/jsonld";
import { AUTHORISATION_HELP_CONFIRMED, isTrainingPublished } from "../data/training";
import { openWizard } from "../utils/wizard";

/**
 * `/reglementation` — always visible (phase 8).
 *
 * Three facts, written as the owner dictated them, and the Official Journal they
 * come from. Nothing is added, interpreted, summarised differently or extended to
 * a case the texts do not cover: no penalty, no deadline, no procedure, no
 * "we handle the paperwork for you" — the page states the framework and links to
 * the source, which is the only authority on it.
 *
 * The sentence about help with authorisations is a refusal, not a service: it is
 * printed while `AUTHORISATION_HELP_CONFIRMED` is false, because promising help
 * the owner has not confirmed would be a claim the site cannot back.
 */
const JORADP_URL = "https://www.joradp.dz";

export default function RegulationPage() {
  const dict = useDict();
  const t = dict.regulation;
  const r = dict.routes.regulation;
  const c = dict.routes.common;

  usePageMeta({
    title: r.meta.title,
    description: r.meta.description,
    path: PATHS.regulation,
    jsonLd: [
      breadcrumbNode([
        { name: c.home, path: "/" },
        { name: r.title },
      ]),
    ],
  });

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} lede={r.lede} crumbs={[{ label: r.title }]} />

      <section aria-labelledby="facts-heading" className="bg-paper py-14 lg:py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h2 id="facts-heading" className="flex items-center gap-3 font-display text-[1.3rem] font-medium tracking-tight text-navy-900">
                <Scale size={18} className="text-signal-600" aria-hidden="true" />
                {t.factsTitle}
              </h2>

              <Reveal>
                <ol className="mt-7 border-t border-line" role="list">
                  {t.facts.map((fact, index) => (
                    <li key={fact.title} className="border-b border-line py-6">
                      <p className="index-row__n font-display text-[13px] font-semibold">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-4 font-display text-[1.1rem] leading-snug font-medium tracking-tight text-navy-900">
                        {fact.title}
                      </h3>
                      <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-soft">{fact.body}</p>
                    </li>
                  ))}
                </ol>
              </Reveal>

              <div className="mt-8 border border-line bg-white p-6">
                <p className="text-[13.5px] leading-relaxed text-ink">{t.sourceNote}</p>
                <a
                  href={JORADP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                >
                  {t.sourceLabel}
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <Reveal>
                <div className="border border-line bg-white p-7">
                  {/* No help with the authorisations: the owner has not confirmed
                      it, so the page says so plainly instead of implying it. */}
                  {AUTHORISATION_HELP_CONFIRMED ? null : (
                    <p className="text-[13px] leading-relaxed text-ink-soft">{dict.training.noAuthorisationHelp}</p>
                  )}

                  <div className={AUTHORISATION_HELP_CONFIRMED ? "" : "mt-6 border-t border-line pt-6"}>
                    <p className="text-[12px] font-medium text-mute">{c.ctaTitle}</p>
                    <button
                      type="button"
                      onClick={() => openWizard()}
                      className="mt-4 inline-flex min-h-11 w-full items-center justify-center bg-navy-900 px-5 py-3 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 active:translate-y-px"
                    >
                      {t.quoteCta}
                    </button>
                    {isTrainingPublished() ? (
                      <Link
                        to={PATHS.formation}
                        className="mt-4 inline-flex min-h-11 items-center border-b border-line-strong pb-0.5 text-[13px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
                      >
                        {t.trainingCta}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
