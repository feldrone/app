import { publishedReviews } from "../data/site";
import { useDict } from "../i18n";
import Reveal from "./Reveal";

/**
 * Customer reviews (phase 3) — a ready component with nothing to show.
 *
 * `dict.site.reviews` is empty, so this returns null. The competitor's review
 * wall is dated and sourced; this one will be too, because the type requires an
 * author, a source and a text, and the component prints a rating only when the
 * owner supplied one. No review is ever composed, reworded or summarised here.
 *
 * When the first review lands, the transparency band stops claiming that no
 * review is displayed — both read `src/data/site.ts`, so the two statements
 * cannot disagree.
 */
export default function Reviews() {
  const dict = useDict();
  const reviews = publishedReviews(dict);
  if (reviews.length === 0) return null;

  const lang = typeof document !== "undefined" ? document.documentElement.lang || "fr" : "fr";
  const formatDate = (value: string | null) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(date);
  };

  return (
    <section aria-labelledby="reviews-heading" className="border-b border-line bg-white py-12 lg:py-16">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <h2
          id="reviews-heading"
          className="font-display text-[1.45rem] leading-tight font-medium tracking-tight text-navy-900 sm:text-[1.75rem]"
        >
          {dict.site.reviewsTitle}
        </h2>
        <Reveal>
          <ul className="mt-7 grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 xl:grid-cols-3" role="list">
            {reviews.map((review, position) => (
              <li key={`${review.author}-${position}`} className="flex flex-col bg-paper p-6 lg:p-7">
                {review.rating !== null ? (
                  <p className="font-display text-[13px] font-semibold text-signal-700 tabular-nums">
                    <span dir="ltr" className="inline-block">
                      {new Intl.NumberFormat(lang, { minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(review.rating)}
                      /5
                    </span>
                  </p>
                ) : null}
                <blockquote className="mt-3 text-[13.5px] leading-relaxed text-ink">
                  <p>{review.text}</p>
                </blockquote>
                <p className="mt-auto pt-6 text-[12px] text-mute">
                  {review.author} — {review.source}
                  {formatDate(review.date) ? <span className="ms-2">{formatDate(review.date)}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
