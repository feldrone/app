import { useState } from "react";
import { ChevronDown } from "lucide-react";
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
 * Services — seven poles, three of them priorities.
 *
 * V14 art direction (docs/upgrade/DESIGN.md §2, §4). This used to be the
 * SaaS-card kit: seven identical white cards with identical hover lift,
 * identical shadow, a badge over every image and an arrow after every button —
 * the most recognisable generated pattern there is, and one that also hid the
 * real structure of the offer (three priorities, four supporting poles).
 *
 * It is now an **index**: one ruled row per pole, exactly like a table of
 * contents in a technical document, which is what this content is. Each row
 * carries its catalogue reference (the dictionary's own `index`, set tabular
 * and used as a pointer, never as decoration), a thumbnail, the pole's
 * coverage, its method on demand, and its two actions. Priority poles sit on
 * white and carry a square datum marker stating a real fact — that they are
 * among the three priorities — instead of a shouty badge.
 *
 * Motion answers the person only: the row brightens under the pointer or the
 * keyboard, the thumbnail settles, the method unfolds. Nothing here animates on
 * its own, so the seven staggered scroll-reveals are gone and one `Reveal`
 * covers the list.
 *
 * Untouched: every string, `id="services"`, `aria-labelledby`, the
 * `aria-expanded`/`aria-controls` accordion contract, `requestQuote(apiValue)`
 * with the canonical French service value (so `POST /api/quote` keeps receiving
 * the same identifiers in every language), the detail links from
 * `routeForLegacyService`, and all seven photographs with their alt text and
 * intrinsic dimensions.
 */
export default function Services({ compact = false }: { compact?: boolean }) {
  const dict = useDict();
  const t = dict.services;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={cn("bg-paper", compact ? "py-12 lg:py-16" : "py-14 md:py-28 lg:py-36")}
    >
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        {/* Header band, then a full-width index.
            The index was first set beside the heading in an 8-of-12 column, and
            the arithmetic does not work: at 1024 px that leaves a four-column
            row about 130 px for its title, intro and coverage. The heading band
            spans the container instead, so the row's text column keeps ~480 px
            at the breakpoint and ~860 px at 1440.

            C1: the fourth column carried a note about how the site was built
            ("no price shown, no model or sensor invented, entries marked À
            compléter signal missing information"). That is a reviewer's note,
            not copy for a visitor, so the band is heading-only now. */}
        <div
          className={cn(
            "grid grid-cols-1 gap-x-12 gap-y-8 border-b border-line lg:grid-cols-12",
            compact ? "pb-8" : "pb-10 lg:pb-12",
          )}
        >
          <div className="lg:col-span-7">
            <SectionHeading
              id="services-heading"
              eyebrow={t.eyebrow}
              title={t.title}
              lede={t.lede}
            />
          </div>
        </div>

        <Reveal>
          <div className="mt-2">
            {publishedServices(dict).map((service) => (
              <ServiceRow key={service.slug} service={service} compact={compact} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ServiceRow({
  service,
  compact = false,
}: {
  service: Dictionary["services"]["list"][number];
  /**
   * Phase 3 — the landing page gained three bands (intent tiles, trust bar,
   * offers), and the mobile home was already the longest page of the site. The
   * index keeps every pole, its reference, its title, its coverage line and its
   * two actions, but drops the photograph, the bullet list and the unfoldable
   * method: those live on `/services` and on each service page, so nothing is
   * removed from the site — only from the phone's first screen.
   */
  compact?: boolean;
}) {
  const dict = useDict();
  const t = dict.services;
  const [open, setOpen] = useState(false);
  const panelId = `service-steps-${service.slug}`;
  const lead = service.priority === "primary";
  const detailRoute = routeForLegacyService(service.slug);

  return (
    <article className={cn("group index-row", lead && "index-row--lead")}>
      <div
        className={cn(
          "grid grid-cols-1 gap-4 md:gap-5 lg:items-start lg:gap-7",
          compact ? "py-4 md:py-5 lg:grid-cols-[3rem_minmax(0,1fr)_auto]" : "py-5 md:py-7 lg:grid-cols-[3rem_10.5rem_minmax(0,1fr)_auto] lg:py-8",
        )}
      >
        {/* Catalogue reference — the dictionary's own number, used as a pointer.
            Order is explicit at every width: on a phone the photograph leads and
            the reference then labels the text block; from lg the four columns run
            reference · photograph · text · actions. */}
        <p className="index-row__n order-2 font-display text-[15px] font-semibold lg:order-1 lg:pt-1">
          <span dir="ltr">{service.index}</span>
        </p>

        <div
          className={cn(
            "relative order-1 hidden aspect-[16/9] w-full overflow-hidden bg-navy-900 lg:order-2 lg:aspect-[4/3] lg:w-full",
            compact ? "" : "md:block",
          )}
        >
          <img
            src={service.image.src}
            srcSet={service.image.srcSet}
            sizes="(max-width: 1023px) 92vw, 10.5rem"
            width={service.image.width}
            height={service.image.height}
            alt={dict.media.services[service.slug] ?? service.image.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full scale-[1.001] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {/* C7 — the card photograph illustrates the discipline, never a
              mission we flew or equipment we own. */}
          <IllustrationTag label={dict.media.caption} />
        </div>

        <div className="order-3 min-w-0">
          <p className="text-[11.5px] font-medium text-mute">{service.tag}</p>
          <h3 className="mt-1.5 font-display text-[1.28rem] leading-tight font-semibold tracking-[-0.015em] text-navy-900">
            {service.title}
          </h3>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft md:mt-2.5">
            {service.intro}
          </p>

          <ul
            className={cn("mt-3 space-y-1 md:mt-4 md:space-y-1.5", compact && "hidden")}
            aria-label={t.coverageLabel(service.title)}
            aria-hidden={compact || undefined}
          >
            {service.points.map((point) => (
              <li
                key={point}
                className="flex items-baseline gap-2.5 text-[12.5px] leading-snug text-ink"
              >
                <span className="datum mt-[7px]" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            className={cn(
              "mt-3.5 hidden min-h-9 w-fit items-center gap-2 border-b border-transparent py-1 text-[12px] font-semibold text-navy-700 transition-colors hover:border-navy-700 hover:text-navy-900 md:mt-5",
              compact ? "" : "md:inline-flex",
            )}
          >
            {t.stepsToggle}
            <ChevronDown
              size={13}
              className={cn("transition-transform duration-300", open && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          <div
            id={panelId}
            hidden={compact || undefined}
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
              open && !compact ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <ol className="overflow-hidden" role="list">
              {service.steps.map((step, idx) => (
                <li
                  key={step}
                  className="flex gap-3 py-[4px] text-[12.5px] leading-snug text-ink-soft first:pt-0 last:pb-0"
                >
                  <span className="w-4 shrink-0 font-display text-[11px] font-semibold text-signal-700 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="order-4 flex flex-row flex-wrap items-center gap-x-5 gap-y-3 md:flex-col md:items-start lg:items-end lg:pt-1">
          {lead && (
            <p className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-signal-700">
              <span className="datum" aria-hidden="true" />
              {t.priorityBadge}
            </p>
          )}
          {detailRoute && (
            <Link
              to={detailRoute as string}
              className="inline-flex min-h-9 items-center border-b border-line-strong pb-0.5 text-[12.5px] font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:text-navy-700"
            >
              {dict.routes.common.detailCta}
            </Link>
          )}
          <button
            type="button"
            onClick={() => openWizard(service.apiValue)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center px-5 text-[12.5px] font-medium transition-colors duration-200 active:translate-y-px",
              lead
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
