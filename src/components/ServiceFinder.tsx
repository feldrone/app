import { useState } from "react";
import { Compass, RotateCcw } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { Link, useRouter } from "../router";
import { PATHS, servicePath } from "../router/routes";
import { useDict } from "../i18n";
import {
  FINDER_MAP,
  publishedAlso,
  publishedNeeds,
  isFinderContextId,
  isFinderNeedId,
  type FinderContextId,
  type FinderNeedId,
} from "../data/finder";
import { requestQuoteRoute } from "../utils/quote";
import { cn } from "../utils/cn";

/**
 * Assisted service selection (V13 — competitive upgrade).
 *
 * The competitor opens its catalogue with "Aide pour choisir ma formation" and
 * then sells a course. FEL DRONE has no catalogue to browse: it has seven poles
 * and a visitor who arrives with a *need*, not with a service name. This block
 * closes that gap — two questions, one orientation, and the chosen pole is
 * handed to the existing quote flow.
 *
 * WHY IT IS SAFE
 *  · it can only ever recommend an EXISTING pole: the need → service mapping is
 *    a typed constant in `src/data/finder.ts`, checked against the dictionary's
 *    need ids by `npm run check:i18n`;
 *  · the recommendation pre-fills the quote request with the canonical French
 *    `apiValue` through `requestQuoteRoute()`, so `POST /api/quote`, its
 *    validation and its payload are untouched;
 *  · it is labelled indicative in every language, and the feasibility study
 *    still happens per request — no capability, price or delay is promised;
 *  · no new route, no new dependency, no global CSS: two `useState` values and
 *    the existing design tokens.
 *
 * Accessibility: the two questions are `role="group"` button sets (not a
 * <select>, so the options stay visible and tappable on a phone), the result is
 * announced with `role="status"`, and every control clears 44 px of height.
 */
export default function ServiceFinder() {
  const dict = useDict();
  const { navigate } = useRouter();
  const t = dict.finder;

  const [need, setNeed] = useState<FinderNeedId | null>(null);
  const [context, setContext] = useState<FinderContextId | null>(null);

  const total = 2;
  const step = need === null ? 1 : context === null ? 2 : 3;
  const target = need ? FINDER_MAP[need] : null;

  /** Canonical French identifier for the API — recovered from the validated
   *  service entry, never written here. */
  const apiValue = target
    ? dict.services.list.find((s) => s.slug === target.legacy)?.apiValue ?? "Autre"
    : "Autre";

  const recommended = target ? dict.routes.service[target.route] : null;

  const reset = () => {
    setNeed(null);
    setContext(null);
  };

  return (
    <section id="assistant" aria-labelledby="finder-heading" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <SectionHeading
          id="finder-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          lede={t.lede}
          className="mb-12 lg:mb-16"
        />

        <Reveal>
          <div className="border border-line bg-paper p-7 sm:p-10">
            {/* Step indicator */}
            <p className="flex items-center gap-3 text-[12.5px] font-semibold text-mute">
              <Compass size={15} className="text-signal-600" aria-hidden="true" />
              <span className="sr-only">{t.aria} — </span>
              {t.stepLabel(Math.min(step, total), total)}
              <span className="flex gap-1.5" aria-hidden="true">
                {[1, 2].map((n) => (
                  <span
                    key={n}
                    className={cn("h-1 w-6 transition-colors duration-300", step >= n ? "bg-signal-600" : "bg-line")}
                  />
                ))}
              </span>
            </p>

            {/* Question 1 — the need */}
            <div className="mt-8" role="group" aria-label={t.questionNeed}>
              <h3 className="font-display text-[1.25rem] leading-snug font-medium tracking-tight text-navy-900">
                {t.questionNeed}
              </h3>
              <ul className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
                {publishedNeeds(t.needs).map((option) => {
                  if (!isFinderNeedId(option.id)) return null;
                  const selected = need === option.id;
                  return (
                    <li key={option.id} className="bg-white">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setNeed(option.id as FinderNeedId);
                          setContext(null);
                        }}
                        className={cn(
                          "flex h-full w-full flex-col items-start gap-1.5 p-5 text-start transition-colors duration-200",
                          selected ? "bg-navy-900 text-white" : "hover:bg-paper/70",
                        )}
                      >
                        <span
                          className={cn(
                            "text-[14px] leading-snug font-semibold tracking-tight",
                            selected ? "text-white" : "text-navy-900",
                          )}
                        >
                          {option.label}
                        </span>
                        <span className={cn("text-[12px] leading-snug", selected ? "text-white/75" : "text-mute")}>
                          {option.hint}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Question 2 — who carries the need */}
            {need !== null && (
              <div className="mt-10 border-t border-line pt-8" role="group" aria-label={t.questionContext}>
                <h3 className="font-display text-[1.25rem] leading-snug font-medium tracking-tight text-navy-900">
                  {t.questionContext}
                </h3>
                <ul className="mt-6 flex flex-wrap gap-3" role="list">
                  {t.contexts.map((option) => {
                    if (!isFinderContextId(option.id)) return null;
                    const selected = context === option.id;
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setContext(option.id as FinderContextId)}
                          className={cn(
                            "min-h-11 border px-5 py-2.5 text-[13px] font-medium transition-colors duration-200",
                            selected
                              ? "border-navy-900 bg-navy-900 text-white"
                              : "border-line-strong text-navy-900 hover:border-navy-900 hover:bg-paper",
                          )}
                        >
                          {option.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {context === null && (
                  <p className="mt-4 text-[12.5px] text-mute">{t.pickHint}</p>
                )}
              </div>
            )}

            {/* Result */}
            {target && recommended && context !== null && (
              <div role="status" className="mt-10 border-t border-line pt-8">
                <p className="text-[12.5px] font-semibold text-signal-700">
                  {t.resultTitle}
                </p>
                <h3 className="mt-4 font-display text-[1.6rem] leading-tight font-medium tracking-tight text-navy-900 sm:text-[1.9rem]">
                  {recommended.label}
                </h3>
                <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
                  {recommended.lede}
                </p>
                <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-mute">
                  {t.resultBody} {t.contextNote[context]}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => requestQuoteRoute(apiValue, navigate)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 bg-navy-900 px-7 py-3.5 text-[13.5px] font-medium tracking-wide text-white transition-[background-color,transform] duration-200 hover:bg-navy-800 active:translate-y-px"
                  >
                    {dict.routes.common.quoteCta}
                  </button>
                  <Link
                    to={servicePath(target.route)}
                    className="inline-flex min-h-12 items-center justify-center border border-line-strong px-7 py-3.5 text-[13.5px] font-medium tracking-wide text-navy-900 transition-colors hover:border-navy-900 hover:bg-paper"
                  >
                    {dict.routes.common.detailCta}
                  </Link>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex min-h-12 items-center justify-center gap-2 px-4 py-3.5 text-[12.5px] font-medium text-navy-700 underline decoration-signal-600 decoration-2 underline-offset-4 transition-colors hover:text-navy-900"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    {t.resetCta}
                  </button>
                </div>

                <div className="mt-10 border-t border-line pt-7">
                  <p className="text-[12.5px] font-semibold text-mute">
                    {t.alsoTitle}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3" role="list">
                    {publishedAlso(target.also).map((slug) => (
                      <li key={slug}>
                        <Link
                          to={servicePath(slug)}
                          className="inline-flex items-center gap-2 text-[13.5px] font-medium text-navy-900"
                        >
                          {dict.routes.service[slug].label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Escape hatch back to the full overview, whatever the step */}
            <p className="mt-8 border-t border-line pt-6 text-[12.5px] text-mute">
              <Link
                to={PATHS.services}
                className="font-medium text-navy-900 underline decoration-signal-600 decoration-2 underline-offset-4"
              >
                {dict.routes.services.title}
              </Link>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
